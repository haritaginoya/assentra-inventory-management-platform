package com.inventory.assentra.service;

import com.inventory.assentra.dto.CategoryRequest;
import com.inventory.assentra.entity.Category;
import com.inventory.assentra.entity.User;
import com.inventory.assentra.exception.BadRequestException;
import com.inventory.assentra.exception.DuplicateResourceException;
import com.inventory.assentra.exception.ResourceNotFoundException;
import com.inventory.assentra.repository.CategoryRepository;
import com.inventory.assentra.repository.ProductRepository;
import com.inventory.assentra.repository.UserRepository;
import lombok.AllArgsConstructor;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public List<Category> getCategories() {
        return categoryRepository.findAll();
    }

    public Category getCategory(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));
    }


    public Category createCategory(CategoryRequest categoryRequest) {

        if(categoryRequest.getName().isBlank()){
            throw new BadRequestException("name must be not blank");
        }
        if(categoryRepository.existsByName(categoryRequest.getName())) {
            throw new DuplicateResourceException("Category with name " + categoryRequest.getName() + " is already exists");
        }
        Category category = new Category();
        category.setName(convertToProperCase(categoryRequest.getName()));

        User user = userRepository.findById(categoryRequest.getUserId()).orElseThrow(() -> new BadRequestException("User not exist"));
        category.setCreatedBy(user);

        return categoryRepository.save(category);
    }


    public void deleteCategory(Long id) {

        Category category = categoryRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));

        if(productRepository.existsByCategoryId(category.getId())){
            throw new BadRequestException("Cannot delete this category. Product record(s) exist for this category.");
        }

        categoryRepository.deleteById(id);
    }
    String convertToProperCase(String string){
        if(string == null || string.isEmpty()) return string;
        return string.substring(0,1).toUpperCase() + string.substring(1).toLowerCase();
    }
}
