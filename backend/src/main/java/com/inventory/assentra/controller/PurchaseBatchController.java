package com.inventory.assentra.controller;

import com.inventory.assentra.dto.PurchaseBatchRequest;
import com.inventory.assentra.entity.PurchaseBatch;
import com.inventory.assentra.response.ApiResponse;
import com.inventory.assentra.service.PurchaseBatchService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("api/purchasebatch")
public class PurchaseBatchController {

    private PurchaseBatchService purchaseBatchService;

    @Autowired
    public void setPurchaseBatchService(PurchaseBatchService purchaseBatchService) {
        this.purchaseBatchService = purchaseBatchService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<PurchaseBatch>>> getAllPurchaseBatches(){

        return ResponseEntity.ok(ApiResponse.success("Fetched All Purchases" , purchaseBatchService.getAllPurchaseBatches()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PurchaseBatch>> getPurchaseBatchById(@PathVariable Long id){
        return ResponseEntity.ok(ApiResponse.success("Got Purchase", purchaseBatchService.getPurchaseBatchById(id)));
    }

    @GetMapping("/product/{id}")
    public ResponseEntity<ApiResponse<List<PurchaseBatch>>> getPurchaseBatchByProductId(@PathVariable Long id){
        return ResponseEntity.ok(ApiResponse.success("Got Purchases By Product", purchaseBatchService.getPurchaseBatchByProductId(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<PurchaseBatch>> createPurchaseBatch(@RequestBody PurchaseBatchRequest purchaseBatchRequest){
        return ResponseEntity.ok(ApiResponse.success("Purchase Created", purchaseBatchService.createPurchaseBatch(purchaseBatchRequest)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<PurchaseBatch>> updatePurchaseBatch(@PathVariable Long id,@RequestBody PurchaseBatchRequest purchaseBatchRequest){
        return ResponseEntity.ok(ApiResponse.success("Purchase Updated" , purchaseBatchService.updatePurchaseBatch(id,purchaseBatchRequest)));
    }

    @PatchMapping("/expire/{id}/user/{userId}")
    public ResponseEntity<ApiResponse<PurchaseBatch>> markExpire(@PathVariable Long id, @PathVariable Long userId){
        return ResponseEntity.ok(ApiResponse.success("Marked as expire" , purchaseBatchService.markExpire(id,userId)));
    }

    @DeleteMapping("/{id}/user/{userId}")
    public ResponseEntity<ApiResponse<PurchaseBatch>> deletePurchase(@PathVariable Long id, @PathVariable Long userId){
        return ResponseEntity.ok(ApiResponse.success("Purchase Deleted" , purchaseBatchService.deletePurchase(id,userId)));
    }

    @GetMapping("/update/{id}")
    public ResponseEntity<ApiResponse<Boolean>> isUpdatable(@PathVariable Long id){
        Boolean res = purchaseBatchService.isUpdatable(id);
        String msg = res?"Yes it is updatable" : "It is not updatable" ;
        return ResponseEntity.ok(ApiResponse.success(msg,res));
    }

}
