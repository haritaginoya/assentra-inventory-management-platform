package com.inventory.assentra.service;

import com.inventory.assentra.dto.PurchaseBatchRequest;
import com.inventory.assentra.entity.Product;
import com.inventory.assentra.entity.PurchaseBatch;
import com.inventory.assentra.entity.User;
import com.inventory.assentra.exception.BadRequestException;
import com.inventory.assentra.exception.ResourceNotFoundException;
import com.inventory.assentra.repository.ProductRepository;
import com.inventory.assentra.repository.PurchaseBatchRepository;
import com.inventory.assentra.repository.SaleItemRepository;
import com.inventory.assentra.repository.UserRepository;
import lombok.AllArgsConstructor;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class PurchaseBatchService {

    private final PurchaseBatchRepository purchaseBatchRepository;
    private final ProductRepository productRepository;
    private final SaleItemRepository saleItemRepository;
    private final UserRepository userRepository;

    public List<PurchaseBatch> getAllPurchaseBatches() {
        return purchaseBatchRepository.findAllByOrderByIdDesc();
    }

    public List<PurchaseBatch> getPurchaseBatchByProductId(Long id) {
        if (productRepository.findById(id).isEmpty()) {
            throw new ResourceNotFoundException("Product not found");
        }
        return purchaseBatchRepository.findByProductId(id);
    }

    public PurchaseBatch createPurchaseBatch(PurchaseBatchRequest purchaseBatchRequest) {

        User user = userRepository.findById(purchaseBatchRequest.getUserId()).orElseThrow(() -> new BadRequestException("User not exist"));

        // Validate product id
        Product product = productRepository.findById(purchaseBatchRequest.getProductId()).orElseThrow(() -> new ResourceNotFoundException("Product not found" ));

        // Validate expiry for expirable product
        if (Boolean.TRUE.equals(product.getIsExpirable()) && purchaseBatchRequest.getExpiryDate() == null) {
            throw new IllegalStateException("Expiry Date is required");
        }
        if (Boolean.FALSE.equals(product.getIsExpirable()) && purchaseBatchRequest.getExpiryDate() != null) {
            purchaseBatchRequest.setExpiryDate(null);
        }

        // Generate batch number
        String lastBatch = purchaseBatchRepository.findTopByProductOrderByIdDesc(product).map(PurchaseBatch::getBatchNumber).orElse(null);

        String newBatchNumber;
        if (lastBatch == null) {
            newBatchNumber = "PROD-" + product.getId() + "-1";
        } else {
            String[] parts = lastBatch.split("-");
            int seq = Integer.parseInt(parts[parts.length - 1]);
            newBatchNumber = "PROD-" + product.getId() + "-" + (seq + 1);
        }

        PurchaseBatch purchaseBatch = new PurchaseBatch();
        purchaseBatch.setProduct(product);
        purchaseBatch.setBatchNumber(newBatchNumber);
        purchaseBatch.setQuantity(purchaseBatchRequest.getQuantity());
        purchaseBatch.setPurchasePrice(purchaseBatchRequest.getPurchasePrice());
        purchaseBatch.setSellingPrice(purchaseBatchRequest.getSellingPrice());
        purchaseBatch.setExpiryDate(purchaseBatchRequest.getExpiryDate());
        purchaseBatch.setCreatedBy(user);
        purchaseBatch.setUpdatedBy(user);

        product.setAvailableStock(product.getAvailableStock()+purchaseBatchRequest.getQuantity());

        return purchaseBatchRepository.save(purchaseBatch);
    }

    public PurchaseBatch updatePurchaseBatch(Long id, PurchaseBatchRequest purchaseBatchRequest) {

        User user = userRepository.findById(purchaseBatchRequest.getUserId()).orElseThrow(() -> new BadRequestException("User not exist"));
        PurchaseBatch purchaseBatch = purchaseBatchRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Purchase Batch not found"));

        // Validate product id
        Product product = productRepository.findById(purchaseBatchRequest.getProductId()).orElseThrow(() -> new ResourceNotFoundException("Product not found" ));

        // Validate expiry for expirable product
        if (Boolean.TRUE.equals(product.getIsExpirable()) && purchaseBatchRequest.getExpiryDate() == null) {
            throw new IllegalStateException("Expiry Date is required");
        }
        if (Boolean.FALSE.equals(product.getIsExpirable()) && purchaseBatchRequest.getExpiryDate() != null) {
            purchaseBatchRequest.setExpiryDate(null);
        }


        if (!Objects.equals(purchaseBatch.getProduct().getId(), purchaseBatchRequest.getProductId())) {
            // Generate batch number
            String lastBatch = purchaseBatchRepository.findTopByProductOrderByIdDesc(product).map(PurchaseBatch::getBatchNumber).orElse(null);

            String newBatchNumber;
            if (lastBatch == null) {
                newBatchNumber = "PROD-" + product.getId() + "-1";
            } else {
                String[] parts = lastBatch.split("-");
                int seq = Integer.parseInt(parts[parts.length - 1]);
                newBatchNumber = "PROD-" + product.getId() + "-" + (seq + 1);
            }
            purchaseBatch.setProduct(product);
            purchaseBatch.setBatchNumber(newBatchNumber);
        }

        purchaseBatch.setQuantity(purchaseBatchRequest.getQuantity());
        purchaseBatch.setPurchasePrice(purchaseBatchRequest.getPurchasePrice());
        purchaseBatch.setSellingPrice(purchaseBatchRequest.getSellingPrice());
        purchaseBatch.setExpiryDate(purchaseBatchRequest.getExpiryDate());
        purchaseBatch.setUpdatedBy(user);

        return purchaseBatchRepository.save(purchaseBatch);
    }

    public PurchaseBatch markExpire(Long id,Long userId) {

        User user = userRepository.findById(userId).orElseThrow(() -> new BadRequestException("User not exist"));
        PurchaseBatch purchaseBatch = purchaseBatchRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Purchase Batch not found"));

        if(purchaseBatch.getExpiryDate() == null)
            throw new BadRequestException("this product is not expirable");

        purchaseBatch.setStatus(PurchaseBatch.BatchStatus.EXPIRED);
        purchaseBatch.setUpdatedBy(user);

        return purchaseBatchRepository.save(purchaseBatch);
    }

    public PurchaseBatch deletePurchase(Long id,Long userId) {

        User user = userRepository.findById(userId).orElseThrow(() -> new BadRequestException("User not exist"));
        PurchaseBatch purchaseBatch = purchaseBatchRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Purchase Batch not found"));

        if(saleItemRepository.existsByPurchaseBatchId(id)){
            throw new BadRequestException("Can not delete this purchase it is already in use");
        }
        purchaseBatch.setUpdatedBy(user);
        purchaseBatch.setDeleted(true);

        return purchaseBatchRepository.save(purchaseBatch);
    }

    public PurchaseBatch getPurchaseBatchById(Long id) {

        if (purchaseBatchRepository.findById(id).isEmpty()) {
            throw new ResourceNotFoundException("Purchase Batch not found");
        }
        return purchaseBatchRepository.findById(id).get();
    }

    public Boolean isUpdatable(Long id){
        return !saleItemRepository.existsByPurchaseBatchId(id);
    }
}
