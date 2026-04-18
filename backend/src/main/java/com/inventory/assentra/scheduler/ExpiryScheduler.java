package com.inventory.assentra.scheduler;

import com.inventory.assentra.repository.PurchaseBatchRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

@Service
public class ExpiryScheduler {

    @Autowired
    private PurchaseBatchRepository purchaseBatchRepository;

    //second minute hour day-of-month month day-of-week
    @Scheduled(cron = "0 0 0 * * *")
    public void updateExpiryStatus() {
        purchaseBatchRepository.updateExpiredStatus();
    }

}
