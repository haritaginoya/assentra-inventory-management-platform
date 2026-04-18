package com.inventory.assentra.service;

import com.inventory.assentra.entity.*;
import com.inventory.assentra.exception.BadRequestException;
import com.inventory.assentra.exception.InsufficientStockException;
import com.inventory.assentra.exception.ResourceNotFoundException;
import com.inventory.assentra.repository.*;
import com.inventory.assentra.dto.SaleItemRequest;
import com.inventory.assentra.dto.SaleRequest;
import com.inventory.assentra.response.SaleItemResponse;
import com.inventory.assentra.response.SaleResponse;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SaleService {

    private final SaleRepository saleRepository;
    private final SaleItemRepository saleItemRepository;
    private final CustomerRepository customerRepository;
    private final ProductRepository productRepository;
    private final PurchaseBatchRepository purchaseBatchRepository;
    private final UserRepository userRepository;
    private final DeliveryAssignmentRepository deliveryAssignmentRepository;
    private Logger logger = LoggerFactory.getLogger(SaleService.class);

    @Transactional
    public SaleResponse createSale(SaleRequest req) {

        User user = userRepository.findById(req.getUserId()).orElseThrow(() -> new BadRequestException("User not exist"));

        if (req.getItems() == null || req.getItems().isEmpty()) {
            throw new BadRequestException("Sale must have at least one item");
        }

        Customer customer = customerRepository.findById(req.getCustomerId()).orElseThrow(() -> new ResourceNotFoundException("Customer not found"));


        // Prepare Sale entity
        Sale sale = new Sale();
        sale.setCustomer(customer);
        sale.setPaymentType(req.getPaymentType());
        sale.setPaymentStatus(req.getPaymentStatus());
        sale.setSaleDate(req.getSaleDate());
        sale.setDeliveryType(req.getDeliveryType());

        if (req.getDeliveryType() == Sale.DeliveryType.HOME_DELIVERY && (req.getDeliveryAddress() == null || req.getDeliveryAddress().isBlank()))
            throw new BadRequestException("Delivery address is compulsory for home delivery");

        sale.setDeliveryAddress(req.getDeliveryAddress());
        sale.setCreatedBy(user);
        sale.setUpdatedBy(user);
        sale = saleRepository.save(sale); // persist to get id

        BigDecimal saleTotal = BigDecimal.ZERO;

        List<SaleItem> persistedItems = new ArrayList<>();

        // For each requested item (product + quantity)
        for (SaleItemRequest itemReq : req.getItems()) {

            if (itemReq.getQuantity() == null || itemReq.getQuantity() <= 0) {
                throw new BadRequestException("Quantity must be > 0 for productId: " + itemReq.getProductId());
            }

            Product product = productRepository.findById(itemReq.getProductId()).orElseThrow(() -> new ResourceNotFoundException("Product not found: " + itemReq.getProductId()));

            int remainingQty = itemReq.getQuantity();

            // fetch available batches for product ordered by createdAt (FIFO)
            List<PurchaseBatch> batches = purchaseBatchRepository.findAvailableBatchesForProduct(product.getId(), PurchaseBatch.BatchStatus.ACTIVE);

            if (batches == null || batches.isEmpty()) {
                throw new InsufficientStockException("No stock available for product: " + product.getName());
            }

            Iterator<PurchaseBatch> it = batches.iterator();

            while (remainingQty > 0 && it.hasNext()) {

                PurchaseBatch batch = it.next();
                long available = batch.getQuantity() - batch.getSold();

                if (available <= 0) continue;

                int useQty = (int) Math.min(available, remainingQty);

                BigDecimal pricePerUnit = BigDecimal.valueOf(batch.getSellingPrice());

                BigDecimal discountPerUnit = itemReq.getDiscount() == null ? BigDecimal.ZERO : BigDecimal.valueOf(itemReq.getDiscount());

                BigDecimal effectiveUnit = pricePerUnit.subtract(discountPerUnit);

                if (effectiveUnit.compareTo(BigDecimal.ZERO) < 0) effectiveUnit = BigDecimal.ZERO;

                BigDecimal lineFinal = effectiveUnit.multiply(BigDecimal.valueOf(useQty));

                // create SaleItem for this batch portion
                SaleItem item = new SaleItem();
                item.setSale(sale);
                item.setPurchaseBatch(batch);
                item.setQuantity(useQty);
                item.setSellingPrice(pricePerUnit);
                item.setDiscount(discountPerUnit);
                item.setFinalPrice(lineFinal);

                saleItemRepository.save(item);
                persistedItems.add(item);

                // update batch quantity
                batch.setSold(batch.getSold() + useQty);
                product.setAvailableStock(product.getAvailableStock() - useQty);

                // mark SOLD
                if (Objects.equals(batch.getQuantity(), batch.getSold())) {
                    batch.setStatus(PurchaseBatch.BatchStatus.SOLD);
                }

                purchaseBatchRepository.save(batch);

                saleTotal = saleTotal.add(lineFinal);
                remainingQty -= useQty;
            }

            if (remainingQty > 0) {
                // insufficient total stock for that product: rollback via exception
                throw new InsufficientStockException("Insufficient stock for product: " + product.getName() + ". Remaining: " + remainingQty);
            }
        }

        // Update sale total and save
        sale.setTotalAmount(saleTotal);


        sale = saleRepository.save(sale);

        // Map persisted items to response DTOs
        List<SaleItemResponse> itemResponses = persistedItems.stream().map(this::mapItemToResponse).collect(Collectors.toList());

        return mapToSaleResponse(sale, itemResponses);
    }

    @Transactional
    public SaleResponse updateSales(Long id, SaleRequest req) {

        User user = userRepository.findById(req.getUserId()).orElseThrow(() -> new BadRequestException("User not exist"));

        Sale sale = saleRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Sale not found"));

        DeliveryAssignment deliveryAssignment = deliveryAssignmentRepository.findBySaleId(id);
        if (deliveryAssignment != null) {
            if (deliveryAssignment.getStatus() != DeliveryAssignment.DeliveryStatus.CREATED && deliveryAssignment.getStatus() != DeliveryAssignment.DeliveryStatus.FAILED) {
                throw new BadRequestException("Can not update this sale this is already out for delivery");
            }
        }
        if (req.getItems() == null || req.getItems().isEmpty()) {
            throw new BadRequestException("Sale must have at least one item");
        }

        Customer customer = customerRepository.findById(req.getCustomerId()).orElseThrow(() -> new ResourceNotFoundException("Customer not found"));


        // Prepare Sale entity
        sale.setCustomer(customer);
        sale.setPaymentType(req.getPaymentType());
        sale.setPaymentStatus(req.getPaymentStatus());
        sale.setSaleDate(req.getSaleDate() == null ? sale.getSaleDate() : req.getSaleDate());
        sale.setDeliveryType(req.getDeliveryType());

        if (req.getDeliveryType() == Sale.DeliveryType.HOME_DELIVERY && (req.getDeliveryAddress() == null || req.getDeliveryAddress().isBlank()))
            throw new BadRequestException("Delivery address is compulsory for home delivery");

        sale.setDeliveryAddress(req.getDeliveryAddress());

        BigDecimal saleTotal = BigDecimal.ZERO;

        List<SaleItem> items = saleItemRepository.findBySaleId(sale.getId());

        // Revert batch quantities
        for (SaleItem item : items) {
            PurchaseBatch batch = item.getPurchaseBatch();
            // add back quantity
            batch.setSold(batch.getSold() - item.getQuantity());
            Product product = productRepository.findById(item.getPurchaseBatch().getProduct().getId()).orElseThrow(() -> new ResourceNotFoundException("Product not found: " + item.getPurchaseBatch().getProduct().getName()));
            product.setAvailableStock(product.getAvailableStock() + item.getQuantity());

            batch.setStatus(PurchaseBatch.BatchStatus.ACTIVE);
            purchaseBatchRepository.save(batch);
        }

        // delete items
        saleItemRepository.deleteAll(items);

        List<SaleItem> persistedItems = new ArrayList<>();

        // For each requested item (product + quantity)
        for (SaleItemRequest itemReq : req.getItems()) {

            if (itemReq.getQuantity() == null || itemReq.getQuantity() <= 0) {
                throw new BadRequestException("Quantity must be > 0 for productId: " + itemReq.getProductId());
            }

            Product product = productRepository.findById(itemReq.getProductId()).orElseThrow(() -> new ResourceNotFoundException("Product not found: " + itemReq.getProductId()));

            int remainingQty = itemReq.getQuantity();

            // fetch available batches for product ordered by createdAt (FIFO)
            List<PurchaseBatch> batches = purchaseBatchRepository.findAvailableBatchesForProduct(product.getId(), PurchaseBatch.BatchStatus.ACTIVE);

            if (batches == null || batches.isEmpty()) {
                throw new InsufficientStockException("No stock available for product: " + product.getName());
            }

            Iterator<PurchaseBatch> it = batches.iterator();

            while (remainingQty > 0 && it.hasNext()) {

                PurchaseBatch batch = it.next();
                long available = batch.getQuantity() - batch.getSold();

                if (available <= 0) continue;

                int useQty = (int) Math.min(available, remainingQty);

                BigDecimal pricePerUnit = BigDecimal.valueOf(batch.getSellingPrice());

                BigDecimal discountPerUnit = itemReq.getDiscount() == null ? BigDecimal.ZERO : BigDecimal.valueOf(itemReq.getDiscount());

                BigDecimal effectiveUnit = pricePerUnit.subtract(discountPerUnit);

                if (effectiveUnit.compareTo(BigDecimal.ZERO) < 0) effectiveUnit = BigDecimal.ZERO;

                BigDecimal lineFinal = effectiveUnit.multiply(BigDecimal.valueOf(useQty));

                // create SaleItem for this batch portion
                SaleItem item = new SaleItem();
                item.setSale(sale);
                item.setPurchaseBatch(batch);
                item.setQuantity(useQty);
                item.setSellingPrice(pricePerUnit);
                item.setDiscount(discountPerUnit);
                item.setFinalPrice(lineFinal);

                saleItemRepository.save(item);
                persistedItems.add(item);

                // update batch quantity
                batch.setSold(batch.getSold() + useQty);
                product.setAvailableStock(product.getAvailableStock() - useQty);

                // mark SOLD
                if (Objects.equals(batch.getQuantity(), batch.getSold())) {
                    batch.setStatus(PurchaseBatch.BatchStatus.SOLD);
                }

                purchaseBatchRepository.save(batch);

                saleTotal = saleTotal.add(lineFinal);
                remainingQty -= useQty;
            }

            if (remainingQty > 0) {
                throw new InsufficientStockException("Insufficient stock for product: " + product.getName() + ". Remaining: " + remainingQty);
            }
        }

        // Update sale total and save
        sale.setTotalAmount(saleTotal);
        sale.setUpdatedBy(user);
        sale = saleRepository.save(sale);

        // Map persisted items to response DTOs
        List<SaleItemResponse> itemResponses = persistedItems.stream().map(this::mapItemToResponse).collect(Collectors.toList());

        return mapToSaleResponse(sale, itemResponses);

    }

    @Transactional
    public void deleteSale(Long saleId, Long userId) {

        if (deliveryAssignmentRepository.existsBySale_Id(saleId))
            throw new BadRequestException("Can not delete this sale it already assigned for delivery");


        User user = userRepository.findById(userId).orElseThrow(() -> new BadRequestException("User not exist"));

        Sale sale = saleRepository.findById(saleId).orElseThrow(() -> new ResourceNotFoundException("Sale not found"));

        List<SaleItem> items = saleItemRepository.findBySaleId(saleId);

        // Revert batch quantities
        for (SaleItem item : items) {
            PurchaseBatch batch = item.getPurchaseBatch();
            // add back quantity
            batch.setSold(batch.getSold() - item.getQuantity());
            purchaseBatchRepository.save(batch);
        }

        // delete items then sale
        saleItemRepository.deleteAll(items);
        sale.setUpdatedBy(user);
        sale.setDeleted(true);
        saleRepository.save(sale);
    }


    @Transactional(readOnly = true)
    public SaleResponse getSaleById(Long id) {
        Sale sale = saleRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Sale not found"));

        List<SaleItemResponse> items = saleItemRepository.findBySaleId(id).stream().map(this::mapItemToResponse).collect(Collectors.toList());

        return mapToSaleResponse(sale, items);
    }

    @Transactional(readOnly = true)
    public List<SaleResponse> getAllSales() {
        List<Sale> sales = saleRepository.findAll();
        return sales.stream().map(s -> {
            List<SaleItemResponse> items = saleItemRepository.findBySaleId(s.getId()).stream().map(this::mapItemToResponse).collect(Collectors.toList());
            return mapToSaleResponse(s, items);
        }).collect(Collectors.toList());
    }

    // mapper helpers
    private SaleItemResponse mapItemToResponse(SaleItem item) {
        PurchaseBatch batch = item.getPurchaseBatch();

        Product p = item.getPurchaseBatch().getProduct();

        return new SaleItemResponse(item.getId(), p.getId(), p.getName(), batch.getId(), batch.getBatchNumber(), item.getQuantity(), item.getSellingPrice(), item.getDiscount(), item.getFinalPrice());
    }

    private SaleResponse mapToSaleResponse(Sale sale, List<SaleItemResponse> items) {
        assert sale.getCustomer() != null;
        return new SaleResponse(sale.getId(), sale.getCustomer().getId(), sale.getCustomer().getName(), sale.getCustomer().getMobileNumber(), sale.getTotalAmount(), sale.getPaymentType() != null ? sale.getPaymentType().name() : null, sale.getPaymentStatus() != null ? sale.getPaymentStatus().name() : null, sale.getSaleDate(), sale.getDeliveryType() != null ? sale.getDeliveryType().name() : null, sale.getDeliveryAddress(), items,sale.getCreatedBy().getUsername());
    }

    String convertToProperCase(String string) {
        if (string == null || string.isEmpty()) return string;
        return string.substring(0, 1).toUpperCase() + string.substring(1).toLowerCase();
    }

    public List<Sale> getAllNotAssignedSale(){
        List<Sale> all = saleRepository.findAll();

        return all.stream().filter((sale) -> {
            return (!deliveryAssignmentRepository.existsBySale_Id(sale.getId())) && sale.getDeliveryType() == Sale.DeliveryType.HOME_DELIVERY;
        }).toList();
    }


}
