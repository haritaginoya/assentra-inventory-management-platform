package com.inventory.assentra.service;

import com.inventory.assentra.dto.UserRequest;
import com.inventory.assentra.entity.User;
import com.inventory.assentra.exception.BadRequestException;
import com.inventory.assentra.exception.DuplicateResourceException;
import com.inventory.assentra.exception.ResourceNotFoundException;
import com.inventory.assentra.repository.DeliveryAssignmentRepository;
import com.inventory.assentra.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class UserService {

    public final UserRepository userRepository;
   public final DeliveryAssignmentRepository deliveryAssignmentRepository;
   private static final Logger logger = LoggerFactory.getLogger(UserService.class);


    public User register(UserRequest userRequest) {

        if (userRepository.findByUsername(userRequest.getUsername()).isPresent()) {
            throw new DuplicateResourceException("User already exist");
        }

        User user = new User();
        user.setUsername(userRequest.getUsername());
        user.setPassword(userRequest.getPassword());
        user.setRole(User.Role.fromString(userRequest.getRole()));

        return userRepository.save(user);
    }

    public List<User> getAllUser() {

        return userRepository.findAllIncludingDeleted();
    }

    public User getUserById(Long id) {
        if (userRepository.findById(id).isEmpty()) {
            throw new ResourceNotFoundException("User not exist");
        }
        return userRepository.findById(id).get();
    }

    public User login(String username, String password) {
        if (userRepository.findByUsername(username).isEmpty()) {
            throw new ResourceNotFoundException("User not exist");
        }
        if (userRepository.findByUsernameAndPassword(username, password).isEmpty()) {
            throw new ResourceNotFoundException("Password is incorrect");
        }
        return userRepository.findByUsernameAndPassword(username, password).get();
    }

    public User updateUser(Long id, UserRequest userRequest) {

        User user = userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("User not Found"));

        if (!Objects.equals(user.getUsername(), userRequest.getUsername()) && userRepository.findByUsername(userRequest.getUsername()).isPresent()) {
            throw new DuplicateResourceException("You can not use this username this name is already in use.");
        }

        if (user.getRole() == User.Role.DELIVERY_PERSON) {
            boolean hasDeliveryHistory = deliveryAssignmentRepository.existsByDeliveryPerson_Id(user.getId());
            User.Role requestedRole = User.Role.fromString(userRequest.getRole());
            if (hasDeliveryHistory && user.getRole() != requestedRole) {
                throw new BadRequestException("You can not update role. This person have delivery history.");
            }
        }

        user.setUsername(userRequest.getUsername());
        user.setPassword(userRequest.getPassword());
        user.setRole(User.Role.fromString(userRequest.getRole()));

        return userRepository.save(user);
    }

    public void updateStatus(Long id, Boolean status) {

        User user = userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("User not Found"));

        user.setActive(status);
        userRepository.save(user);

    }

}
