package com.petcare.backend.dto;

import com.petcare.backend.model.AppointmentStatus;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public class AppointmentDtos {

    public record AppointmentRequest(
            @NotNull Long petId,
            @NotNull @Future LocalDateTime appointmentTime,
            @NotBlank String reason,
            String notes
    ) {}

    public record StatusUpdateRequest(
            @NotNull AppointmentStatus status
    ) {}

    public record AppointmentResponse(
            Long id,
            Long petId,
            String petName,
            Long clientId,
            String clientName,
            LocalDateTime appointmentTime,
            String reason,
            String notes,
            AppointmentStatus status
    ) {}
}
