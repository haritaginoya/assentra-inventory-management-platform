package com.inventory.assentra.service;

import com.inventory.assentra.dto.ProductRequest;
import com.inventory.assentra.entity.Category;
import com.inventory.assentra.entity.Product;
import com.inventory.assentra.entity.PurchaseBatch;
import com.inventory.assentra.entity.User;
import com.inventory.assentra.exception.BadRequestException;
import com.inventory.assentra.exception.DuplicateResourceException;
import com.inventory.assentra.exception.ResourceNotFoundException;
import com.inventory.assentra.repository.CategoryRepository;
import com.inventory.assentra.repository.ProductRepository;
import com.inventory.assentra.repository.PurchaseBatchRepository;
import com.inventory.assentra.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final PurchaseBatchRepository purchaseBatchRepository;
    private final UserRepository userRepository;

    public List<Product> getAllProducts() {
        return productRepository.findAllByOrderByIdDesc();
    }

    public Product getProductById(Long id) {
        if (productRepository.findById(id).isEmpty()) {
            throw new ResourceNotFoundException("Product not found with id " + id);
        }
        return productRepository.findById(id).get();
    }

    public Product createProduct(ProductRequest productRequest) {

        User user = userRepository.findById(productRequest.getUserId()).orElseThrow(() -> new BadRequestException("User not exist"));
        Category category = categoryRepository.findById(productRequest.getCategoryId()).orElseThrow(() -> new ResourceNotFoundException("Category not found!"));
        Optional<Product> any = productRepository.findAnyByNameAndCategoryIdAndCompanyNameIncludingDeleted(productRequest.getName(), category.getId(), productRequest.getCompanyName());

        if (any.isPresent()) {
            Product found = any.get();
            if (Boolean.TRUE.equals(found.getDeleted())) {

                found.setDeleted(false);
                found.setIsExpirable(productRequest.getIsExpirable());
                found.setReorderLevel(productRequest.getReorderLevel());
                found.setUpdatedBy(user);

                return productRepository.save(found);
            } else {
                throw new DuplicateResourceException("Product with same name, category, and company already exists!");
            }
        }


        Product product = new Product();
        product.setName(convertToProperCase(productRequest.getName()));
        product.setCategory(category);
        product.setCompanyName(convertToProperCase(productRequest.getCompanyName()));
        product.setIsExpirable(productRequest.getIsExpirable());
        product.setReorderLevel(productRequest.getReorderLevel());
        product.setCreatedBy(user);
        product.setUpdatedBy(user);

        return productRepository.save(product);
    }

    public Product updateProduct(Long id, ProductRequest productRequest, Long userId) {
        try {
            Product product = productRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Product not found with id " + id));

            User user = userRepository.findById(userId).orElseThrow(() -> new BadRequestException("User not exist"));
            Category category = categoryRepository.findById(productRequest.getCategoryId()).orElseThrow(() -> new ResourceNotFoundException("Category not found!"));

            // 1. Check if any product exists in DB including deleted
            Optional<Product> any = productRepository.findAnyByNameAndCategoryIdAndCompanyNameIncludingDeleted(productRequest.getName(), category.getId(), productRequest.getCompanyName());

            if (any.isPresent()) {

                Product found = any.get();

                if (Boolean.TRUE.equals(found.getDeleted())) {

                    found.setIsExpirable(productRequest.getIsExpirable());
                    found.setDeleted(false);
                    found.setUpdatedBy(user);
                    found.setReorderLevel(productRequest.getReorderLevel());

                    // delete this product
                    product.setDeleted(true);
                    product.setUpdatedBy(user);
                    productRepository.save(product);

                    return productRepository.save(found);
                }
            }

            product.setName(convertToProperCase(productRequest.getName()));
            product.setCategory(category);
            product.setCompanyName(convertToProperCase(productRequest.getCompanyName()));
            product.setIsExpirable(productRequest.getIsExpirable());
            product.setReorderLevel(productRequest.getReorderLevel());
            product.setUpdatedBy(user);

            return productRepository.save(product);

        } catch (Exception e) {
            throw new DuplicateResourceException("Product with same name, category, and company already exists!");
        }
    }

    public void deleteProduct(Long id, Long userId) {

        Product product = productRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Product not found with id " + id));

        if (purchaseBatchRepository.existsByProductId(product.getId())) {
            throw new BadRequestException("Cannot delete this product. Purchase record(s) exist for this product.");
        }

        User user = userRepository.findById(userId).orElseThrow(() -> new BadRequestException("User not exist"));

        product.setUpdatedBy(user);
        product.setDeleted(true);

        productRepository.save(product);
    }


    public List<Product> getExpirableProducts() {
        return productRepository.findByIsExpirableTrue();
    }

    String convertToProperCase(String string) {
        if (string == null || string.isEmpty()) return string;
        return string.substring(0, 1).toUpperCase() + string.substring(1).toLowerCase();
    }

    public List<Product> getAvailableProductInStock() {
        List<Product> products = getAllProducts();

        return products.stream().filter((product) -> {
            return product.getAvailableStock() > 0;
        }).toList();
    }

    public List<Product> getLowStockProduct(){
        List<Product> products = getAllProducts();

        return products.stream().filter((product) -> {
            return product.getAvailableStock() < product.getReorderLevel();
        }).toList();
    }

}