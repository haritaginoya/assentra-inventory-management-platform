package com.inventory.assentra.controller;

import com.inventory.assentra.dto.UserRequest;
import com.inventory.assentra.entity.User;
import com.inventory.assentra.response.ApiResponse;
import com.inventory.assentra.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("api/user")
public class UserController {

    private UserService userService;

    @Autowired
    public void setUserService(UserService userService) {
        this.userService = userService;
    }
    
    @GetMapping
    public ResponseEntity<ApiResponse<List<User>>> getAllUser(){
        return ResponseEntity.ok(ApiResponse.success("All users" , userService.getAllUser()));
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<User>> register(@RequestBody UserRequest userRequest){
        return ResponseEntity.ok(ApiResponse.success("User Created" , userService.register(userRequest) ));
    }

    @GetMapping("/{id}")
    public  ResponseEntity<ApiResponse<User>> getUserById(@PathVariable Long id){
        return ResponseEntity.ok(ApiResponse.success("User Found By Id",userService.getUserById(id)));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<User>> login(@RequestBody UserRequest userRequest){
        return ResponseEntity.ok(ApiResponse.success("Login Success" , userService.login(userRequest.getUsername(),userRequest.getPassword())));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<User>> updateUser(@PathVariable Long id ,@RequestBody UserRequest userRequest){
        return ResponseEntity.ok(ApiResponse.success("User Updated" , userService.updateUser(id,userRequest)));
    }

    @PatchMapping("/{id}/status/")
    public ResponseEntity<ApiResponse> updateStatus(@PathVariable Long id , @RequestParam Boolean status){

        userService.updateStatus(id,status);
        return  ResponseEntity.ok(ApiResponse.success("Status Updated",null));
    }

}
