package com.petcare.backend.dto;

import com.petcare.backend.model.Role;

import java.time.Instant;
import java.util.List;

public class ClientDtos {

    public record ClientResponse(
            Long id,
            String fullName,
            String email,
            String phone,
            Role role,
            Instant createdAt,
            List<PetDtos.PetResponse> pets
    ) {}
}
