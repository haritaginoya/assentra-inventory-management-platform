package com.inventory.assentra;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class AssentraApplication {
    public static void main(String[] args) {
        SpringApplication.run(AssentraApplication.class, args);
    }
}
