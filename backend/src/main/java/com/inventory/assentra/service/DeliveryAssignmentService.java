package com.inventory.assentra.service;

import com.inventory.assentra.entity.DeliveryAssignment;
import com.inventory.assentra.entity.Sale;
import com.inventory.assentra.entity.User;
import com.inventory.assentra.exception.BadRequestException;
import com.inventory.assentra.exception.ResourceNotFoundException;
import com.inventory.assentra.repository.DeliveryAssignmentRepository;
import com.inventory.assentra.repository.SaleRepository;
import com.inventory.assentra.dto.DeliveryAssignmentRequest;
import com.inventory.assentra.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DeliveryAssignmentService {

    private final DeliveryAssignmentRepository deliveryAssignmentRepository;
    private final SaleRepository saleRepository;
    private final UserRepository userRepository;

    public DeliveryAssignment assignDelivery(DeliveryAssignmentRequest req) {
        if (req.getSaleId() == null)
            throw new BadRequestException("Sale ID must not be null");

        if (req.getDeliveryPersonId() == null)
            throw new BadRequestException("Delivery Person ID must not be null");


        Sale sale = saleRepository.findById(req.getSaleId())
                .orElseThrow(() -> new RuntimeException("Sale not found"));

        User user = userRepository.findById(req.getUserId()).orElseThrow(() -> new BadRequestException("User not exist"));

        if(sale.getPaymentStatus() == Sale.PaymentStatus.PENDING)
            throw new BadRequestException("Payment is pending");

        if(deliveryAssignmentRepository.existsBySale_Id(sale.getId()))
            throw new BadRequestException("This sale is already assigned to someone");

        DeliveryAssignment da = new DeliveryAssignment();
        da.setSale(sale);

        User deliveryUser = userRepository.findById(req.getDeliveryPersonId())
                .orElseThrow(() -> new ResourceNotFoundException("Delivery person not found"));

        if (!Boolean.TRUE.equals(deliveryUser.getActive()))
            throw new BadRequestException("Delivery person is not active");
        if (deliveryUser.getRole() != User.Role.DELIVERY_PERSON)
            throw new BadRequestException("User is not a delivery person");

        da.setDeliveryPerson(deliveryUser);
        da.setExpectedDeliveryDate(req.getExpectedDeliveryDate());
        da.setRemarks(req.getRemarks());
        da.setStatus(DeliveryAssignment.DeliveryStatus.CREATED);
        da.setCreatedBy(user);
        da.setUpdatedBy(user);

        return deliveryAssignmentRepository.save(da);
    }

    public DeliveryAssignment updateStatus(Long id, DeliveryAssignment.DeliveryStatus status, String remarks,Long userId) {

        DeliveryAssignment da = deliveryAssignmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Delivery not found"));

        User user = userRepository.findById(userId).orElseThrow(() -> new BadRequestException("User not exist"));
        da.setUpdatedBy(user);
        da.setStatus(status);

        if (remarks != null) da.setRemarks(remarks);

        return deliveryAssignmentRepository.save(da);
    }

    public List<DeliveryAssignment> getAll() {

        return deliveryAssignmentRepository.findAll().stream().filter((dlvr) -> {
            return dlvr.getStatus() != DeliveryAssignment.DeliveryStatus.DELIVERED;
        }).toList();
    }

    public List<DeliveryAssignment> getAllDelivered() {

        return deliveryAssignmentRepository.findAll().stream().filter((dlvr) -> {
            return dlvr.getStatus() == DeliveryAssignment.DeliveryStatus.DELIVERED;
        }).toList();
    }

    public DeliveryAssignment getById(Long id) {
        return deliveryAssignmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Delivery not found"));
    }

    public void delete(Long id,Long userId) {

        DeliveryAssignment da = deliveryAssignmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Delivery not found"));

        User user = userRepository.findById(userId).orElseThrow(() -> new BadRequestException("User not exist"));

        da.setDeleted(true);
        da.setUpdatedBy(user);

        deliveryAssignmentRepository.save(da);

    }

    public List<DeliveryAssignment> getAssignmentsByStatus(DeliveryAssignment.DeliveryStatus status) {
        return deliveryAssignmentRepository.findByStatus(status);
    }

    public List<DeliveryAssignment> getTodayDeliveries() {
        LocalDate today = LocalDate.now();

        // Start and end of the day
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.atTime(LocalTime.MAX);

        return deliveryAssignmentRepository.findByExpectedDeliveryDateBetween(startOfDay, endOfDay);
    }

    public List<DeliveryAssignment> getOverdueDeliveries() {
        LocalDateTime now = LocalDateTime.now();


        return deliveryAssignmentRepository.findByExpectedDeliveryDateBeforeAndStatusNot(
                now,
                DeliveryAssignment.DeliveryStatus.DELIVERED
        );
    }

    String convertToProperCase(String string){
        if(string == null || string.isEmpty()) return string;
        return string.substring(0,1).toUpperCase() + string.substring(1).toLowerCase();
    }
}
