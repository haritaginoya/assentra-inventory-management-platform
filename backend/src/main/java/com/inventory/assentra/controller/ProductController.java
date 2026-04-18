package com.inventory.assentra.controller;

import com.inventory.assentra.dto.ProductRequest;
import com.inventory.assentra.entity.Product;
import com.inventory.assentra.response.ApiResponse;
import com.inventory.assentra.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin
@RequestMapping("/api/products")
public class ProductController {

    private ProductService productService;

    @Autowired
    public void setProductService(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Product>>> getAllProducts() {
        return ResponseEntity.ok(ApiResponse.success("Fetched All Products" , productService.getAllProducts()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Product>> createProduct(@RequestBody ProductRequest productRequest) {
        return ResponseEntity.ok(ApiResponse.success("Product Added" , productService.createProduct(productRequest)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Product>> getProductById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Product found with id " + id, productService.getProductById(id)));
    }

    @PutMapping("/{id}/user/{userId}")
    public ResponseEntity<ApiResponse<Product>> updateProduct(@PathVariable Long id, @PathVariable Long userId,@RequestBody ProductRequest productRequest) {
        return ResponseEntity.ok(ApiResponse.success("Product Updated" , productService.updateProduct(id,productRequest,userId)));
    }

    @DeleteMapping("/{id}/user/{userId}")
    public ResponseEntity<ApiResponse> deleteProduct(@PathVariable Long id, @PathVariable Long userId) {
        productService.deleteProduct(id,userId);
        return ResponseEntity.ok(ApiResponse.success("Product Deleted" ,null ));
    }

    @GetMapping("/expiring-soon")
    public ResponseEntity<ApiResponse<List<Product>>> getExpiringSoonProducts() {
        return ResponseEntity.ok(ApiResponse.success("Expirable products" , productService.getExpirableProducts()));

    }
    @GetMapping("/available-product-in-stock")
    public ResponseEntity<ApiResponse<List<Product>>> getAvailableProductInStock() {
        return ResponseEntity.ok(ApiResponse.success("Available products in stock" , productService.getAvailableProductInStock()));
    }

    @GetMapping("/low-stock-product")
    public ResponseEntity<ApiResponse<List<Product>>> getLowStockProduct() {
        return ResponseEntity.ok(ApiResponse.success("Available products in stock" , productService.getLowStockProduct()));

    }


}

