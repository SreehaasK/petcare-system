package com.petcare.backend.controller;

import com.petcare.backend.dto.ClientDtos.ClientResponse;
import com.petcare.backend.service.CurrentUserService;
import com.petcare.backend.service.DtoMapper;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/me")
public class MeController {

    private final CurrentUserService currentUserService;

    public MeController(CurrentUserService currentUserService) {
        this.currentUserService = currentUserService;
    }

    @GetMapping
    public ClientResponse me() {
        return DtoMapper.toClientResponse(currentUserService.getCurrentUser());
    }
}
