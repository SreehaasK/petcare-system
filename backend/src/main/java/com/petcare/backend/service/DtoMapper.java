package com.petcare.backend.service;

import com.petcare.backend.dto.AppointmentDtos.AppointmentResponse;
import com.petcare.backend.dto.ClientDtos.ClientResponse;
import com.petcare.backend.dto.PetDtos.PetResponse;
import com.petcare.backend.model.Appointment;
import com.petcare.backend.model.Pet;
import com.petcare.backend.model.User;

import java.util.List;

public final class DtoMapper {

    private DtoMapper() {}

    public static PetResponse toPetResponse(Pet pet) {
        return new PetResponse(
                pet.getId(),
                pet.getName(),
                pet.getSpecies(),
                pet.getBreed(),
                pet.getAge(),
                pet.getOwner().getId(),
                pet.getOwner().getFullName()
        );
    }

    public static AppointmentResponse toAppointmentResponse(Appointment a) {
        return new AppointmentResponse(
                a.getId(),
                a.getPet().getId(),
                a.getPet().getName(),
                a.getClient().getId(),
                a.getClient().getFullName(),
                a.getAppointmentTime(),
                a.getReason(),
                a.getNotes(),
                a.getStatus()
        );
    }

    public static ClientResponse toClientResponse(User user) {
        List<PetResponse> pets = user.getPets().stream().map(DtoMapper::toPetResponse).toList();
        return new ClientResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole(),
                user.getCreatedAt(),
                pets
        );
    }
}
