package com.inventory.assentra.service;

import com.inventory.assentra.dto.CustomerRequest;
import com.inventory.assentra.entity.Customer;
import com.inventory.assentra.entity.User;
import com.inventory.assentra.exception.BadRequestException;
import com.inventory.assentra.exception.ResourceNotFoundException;
import com.inventory.assentra.repository.CustomerRepository;
import com.inventory.assentra.repository.SaleRepository;
import com.inventory.assentra.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final SaleRepository saleRepository;
    private final UserRepository userRepository;

    // Create Customer
    public Customer createCustomer(CustomerRequest request) {

        if (customerRepository.existsByMobileNumber(request.getMobileNumber())) {
            throw new RuntimeException("Customer with this mobile number already exists!");
        }

        User user = userRepository.findById(request.getUserId()).orElseThrow(() -> new BadRequestException("User not exist"));

        Customer customer = new Customer();
        customer.setName(convertToProperCase(request.getName()));
        customer.setEmail(request.getEmail().toLowerCase());
        customer.setMobileNumber(request.getMobileNumber());
        customer.setWhatsappNumber(request.getWhatsappNumber());
        customer.setAddress(request.getAddress());
        customer.setCreatedBy(user);
        customer.setUpdatedBy(user);

        return customerRepository.save(customer);
    }

    // Get all active customers
    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }

    // Get customer by ID
    public Customer getCustomerById(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found with id: " + id));
    }

    // Update customer
    public Customer updateCustomer(Long id, CustomerRequest request) {

        Customer customer = getCustomerById(id);
        if (!Objects.equals(request.getMobileNumber(), customer.getMobileNumber()) && customerRepository.existsByMobileNumber(request.getMobileNumber())) {
            throw new RuntimeException("You can not use this mobile number other customer with this mobile number already exists!");
        }
        User user = userRepository.findById(request.getUserId()).orElseThrow(() -> new BadRequestException("User not exist"));

        customer.setName(convertToProperCase(request.getName()));
        customer.setEmail(request.getEmail().toLowerCase());
        customer.setMobileNumber(request.getMobileNumber());
        customer.setWhatsappNumber(request.getWhatsappNumber());
        customer.setAddress(request.getAddress());
        customer.setUpdatedBy(user);

        return customerRepository.save(customer);
    }

    // Soft delete (mark as inactive)
    public void deleteCustomer(Long id,Long userId) {

        Customer customer = getCustomerById(id);

        if(saleRepository.existsByCustomerId(customer.getId())){
            throw new BadRequestException("Cannot delete this customer. Sales record(s) exist for this customer.");
        }

        User user = userRepository.findById(userId).orElseThrow(() -> new BadRequestException("User not exist"));
        customer.setDeleted(true);
        customer.setUpdatedBy(user);

    }

    String convertToProperCase(String string){
        if(string == null || string.isEmpty()) return string;
        return string.substring(0,1).toUpperCase() + string.substring(1).toLowerCase();
    }
}
