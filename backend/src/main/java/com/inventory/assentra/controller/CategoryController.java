package com.inventory.assentra.controller;

import com.inventory.assentra.dto.CategoryRequest;
import com.inventory.assentra.entity.Category;
import com.inventory.assentra.response.ApiResponse;
import com.inventory.assentra.service.CategoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {


    private CategoryService categoryService;

    @Autowired
    public void setCategoryService(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Category>>> getCategories() {

        List<Category> list = categoryService.getCategories();

        return ResponseEntity.ok(ApiResponse.success("Fetched all categories",list));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Category>> getCategory(@PathVariable Long id) {

        return ResponseEntity.ok(ApiResponse.success("Fetched category",categoryService.getCategory(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Category>> createCategory(@RequestBody CategoryRequest categoryRequest ) {

        return ResponseEntity.ok(ApiResponse.success("Category Created",categoryService.createCategory(categoryRequest)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse> deleteCategory(@PathVariable Long id) {
        categoryService.deleteCategory(id);
        return ResponseEntity.ok(ApiResponse.success("Category Deleted",null));
    }

}
