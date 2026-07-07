package com.petcare.backend.controller;

import com.petcare.backend.dto.ClientDtos.ClientResponse;
import com.petcare.backend.service.ClientService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clients")
@PreAuthorize("hasRole('ADMIN')")
public class ClientController {

    private final ClientService clientService;

    public ClientController(ClientService clientService) {
        this.clientService = clientService;
    }

    @GetMapping
    public List<ClientResponse> all() {
        return clientService.getAllClients();
    }

    @GetMapping("/{id}")
    public ClientResponse one(@PathVariable Long id) {
        return clientService.getClient(id);
    }
}
