package com.petcare.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;

public class PetDtos {

    public record PetRequest(
            @NotBlank String name,
            String species,
            String breed,
            @PositiveOrZero Integer age
    ) {}

    public record PetResponse(
            Long id,
            String name,
            String species,
            String breed,
            Integer age,
            Long ownerId,
            String ownerName
    ) {}
}
