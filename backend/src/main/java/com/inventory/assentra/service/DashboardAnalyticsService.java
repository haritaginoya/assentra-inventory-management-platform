package com.inventory.assentra.service;

import com.inventory.assentra.dto.ProductTrendDTO;
import com.inventory.assentra.dto.SalesTrendDTO;
import com.inventory.assentra.entity.DeliveryAssignment;
import com.inventory.assentra.repository.CustomerRepository;
import com.inventory.assentra.repository.DeliveryAssignmentRepository;
import com.inventory.assentra.repository.SaleItemRepository;
import com.inventory.assentra.repository.SaleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.GetMapping;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardAnalyticsService {

    private final SaleRepository saleRepository;
    private final SaleItemRepository saleItemRepository;
    private final CustomerRepository customerRepository;
    private final DeliveryAssignmentRepository deliveryAssignmentRepository;

    public List<Map<String, Object>> getMonthlySales() {
        return formatResult(saleRepository.getMonthlySalesTrend(), "month", "total");
    }

    public List<Map<String, Object>> getYearlySales() {
        return formatResult(saleRepository.getYearlySalesTrend(), "year", "total");
    }

    private List<Map<String, Object>> formatResult(List<Object[]> result, String key1, String key2) {
        List<Map<String, Object>> list = new ArrayList<>();
        for (Object[] row : result) {
            Map<String, Object> map = new HashMap<>();
            map.put(key1, row[0]);
            map.put(key2, row[1]);
            list.add(map);
        }
        return list;
    }

    public List<ProductTrendDTO> getTrendingProducts() {
        return saleItemRepository.getTrendingProducts();
    }

    public Integer getTotalSaleByUser(Long id) {

        return saleRepository.countByCreatedBy_Id(id);
    }

    public Integer getTodaySaleByUser(Long id) {
        LocalDate today = LocalDate.now();

        // Start and end of the day
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.atTime(LocalTime.MAX);

        return saleRepository.countByCreatedBy_IdAndCreatedAtBetween(id, startOfDay, endOfDay);
    }

    public Integer getTotalCustomerByUser(Long id) {

        return customerRepository.countByCreatedBy_Id(id);
    }


    public Integer getTodayCustomerByUser(Long id) {
        LocalDate today = LocalDate.now();

        // Start and end of the day
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.atTime(LocalTime.MAX);

        return customerRepository.countByCreatedBy_IdAndCreatedAtBetween(id, startOfDay, endOfDay);
    }




    public BigDecimal  getAllTodaySale() {
        LocalDate today = LocalDate.now();

        // Start and end of the day
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.atTime(LocalTime.MAX);

        return saleRepository.sumTotalAmountByCreatedAtBetween(startOfDay,endOfDay);
    }

    public BigDecimal getAllTotalSale() {
        return saleRepository.sumTotalAmount();
    }

    public Integer getTotalDueDeliveryByUser(Long id) {
        LocalDate today = LocalDate.now();

        // Start and end of the day
        LocalDateTime startOfDay = today.atStartOfDay();

        return deliveryAssignmentRepository.countByExpectedDeliveryDateBeforeAndDeliveryPerson_IdAndStatusNot(startOfDay,id, DeliveryAssignment.DeliveryStatus.DELIVERED);
    }

    public Integer getTodayPendingDeliveryByUser(Long id) {
        LocalDate today = LocalDate.now();

        // Start and end of the day
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.atTime(LocalTime.MAX);
        return  deliveryAssignmentRepository.countByExpectedDeliveryDateBetweenAndDeliveryPerson_IdAndStatusNot(startOfDay,endOfDay,id, DeliveryAssignment.DeliveryStatus.DELIVERED);
    }



    public Integer getTotalPendingDeliveryByUser(Long id) {

        return deliveryAssignmentRepository.countByDeliveryPerson_IdAndStatusNot(id,DeliveryAssignment.DeliveryStatus.DELIVERED);
    }

    public Integer getTotalCompletedDeliveryByUser(Long id) {
        return deliveryAssignmentRepository.countByStatusAndDeliveryPerson_Id(DeliveryAssignment.DeliveryStatus.DELIVERED,id);
    }

}

