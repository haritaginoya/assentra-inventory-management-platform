package com.inventory.assentra.repository;

import com.inventory.assentra.entity.DeliveryAssignment;
import com.inventory.assentra.entity.Sale;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import javax.swing.text.StyledEditorKit;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface DeliveryAssignmentRepository extends JpaRepository<DeliveryAssignment, Long> {
    List<DeliveryAssignment> findByStatus(DeliveryAssignment.DeliveryStatus status);
    Boolean existsBySale_Id(Long id);
    DeliveryAssignment findBySaleId(Long id);
    List<DeliveryAssignment> findByExpectedDeliveryDateBetween(LocalDateTime start, LocalDateTime end);
    List<DeliveryAssignment> findByExpectedDeliveryDateBeforeAndStatusNot(LocalDateTime dateTime, DeliveryAssignment.DeliveryStatus status);

    Boolean existsByDeliveryPerson_Id(Long id);

    //today pending
    Integer countByExpectedDeliveryDateBetweenAndDeliveryPerson_IdAndStatusNot(LocalDateTime start, LocalDateTime end,Long id,DeliveryAssignment.DeliveryStatus status);

    // due
    Integer countByExpectedDeliveryDateBeforeAndDeliveryPerson_IdAndStatusNot(
            LocalDateTime dateTime,
            Long id,
            DeliveryAssignment.DeliveryStatus status
    );
    //total pending
    Integer countByDeliveryPerson_IdAndStatusNot(
            Long id,
            DeliveryAssignment.DeliveryStatus status
    );
    // total delivered
    Integer countByStatusAndDeliveryPerson_Id(DeliveryAssignment.DeliveryStatus status,Long id);

}
