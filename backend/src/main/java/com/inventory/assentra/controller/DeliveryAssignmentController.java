package com.inventory.assentra.controller;

import com.inventory.assentra.entity.DeliveryAssignment;
import com.inventory.assentra.dto.DeliveryAssignmentRequest;
import com.inventory.assentra.response.ApiResponse;
import com.inventory.assentra.service.DeliveryAssignmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/delivery")
@RequiredArgsConstructor
public class DeliveryAssignmentController {

    private final DeliveryAssignmentService deliveryAssignmentService;

    @PostMapping
    public ResponseEntity<ApiResponse<DeliveryAssignment>> assignDelivery(@RequestBody DeliveryAssignmentRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Delivery Assigned", deliveryAssignmentService.assignDelivery(request)));
    }

    @PutMapping("/user/{userId}/update-status/{id}")
    public ResponseEntity<ApiResponse<DeliveryAssignment>> updateStatus(
            @PathVariable Long id,
            @RequestParam DeliveryAssignment.DeliveryStatus status,
            @RequestParam(required = false) String remarks,
            @PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success("Status Updated", deliveryAssignmentService.updateStatus(id, status, remarks, userId)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<DeliveryAssignment>>> getAll() {
        List<DeliveryAssignment> list = deliveryAssignmentService.getAll();
        return ResponseEntity.ok(ApiResponse.success("All Deliveries", list));
    }

    @GetMapping("/delivered")
    public ResponseEntity<ApiResponse<List<DeliveryAssignment>>> getAllDelivered() {
        List<DeliveryAssignment> list = deliveryAssignmentService.getAllDelivered();
        return ResponseEntity.ok(ApiResponse.success("All Deliveries", list));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<DeliveryAssignment>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Delivery Found", deliveryAssignmentService.getById(id)));
    }

    @DeleteMapping("/{id}/user/{userId}")
    public ResponseEntity<ApiResponse> delete(@PathVariable Long id, @PathVariable Long userId) {
        deliveryAssignmentService.delete(id, userId);
        return ResponseEntity.ok(ApiResponse.success("Delivery Deleted", null));
    }

    @GetMapping("/filter")
    public ResponseEntity<ApiResponse<List<DeliveryAssignment>>> getDeliveriesByStatus(
            @RequestParam(required = false) DeliveryAssignment.DeliveryStatus status) {

        List<DeliveryAssignment> assignments;

        if (status != null) {
            assignments = deliveryAssignmentService.getAssignmentsByStatus(status);
            return ResponseEntity.ok(ApiResponse.success("Deliveries filtered by status", assignments));
        } else {
            assignments = deliveryAssignmentService.getAssignmentsByStatus(DeliveryAssignment.DeliveryStatus.CREATED);
            return ResponseEntity.ok(ApiResponse.success("Deliveries (default: CREATED)", assignments));
        }
    }

    @GetMapping("/filter/today")
    public ResponseEntity<ApiResponse<List<DeliveryAssignment>>> getTodayDeliveries() {
        List<DeliveryAssignment> assignments = deliveryAssignmentService.getTodayDeliveries();
        return ResponseEntity.ok(ApiResponse.success("Today's deliveries fetched successfully", assignments));
    }

    @GetMapping("/filter/overdue")
    public ResponseEntity<ApiResponse<List<DeliveryAssignment>>> getOverdueDeliveries() {
        List<DeliveryAssignment> overdueDeliveries = deliveryAssignmentService.getOverdueDeliveries();
        return ResponseEntity.ok(ApiResponse.success("Overdue deliveries fetched successfully", overdueDeliveries));
    }



}
