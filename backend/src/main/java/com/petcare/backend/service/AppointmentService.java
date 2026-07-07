package com.petcare.backend.service;

import com.petcare.backend.dto.AppointmentDtos.AppointmentRequest;
import com.petcare.backend.dto.AppointmentDtos.AppointmentResponse;
import com.petcare.backend.dto.AppointmentDtos.StatusUpdateRequest;
import com.petcare.backend.exception.BadRequestException;
import com.petcare.backend.exception.ResourceNotFoundException;
import com.petcare.backend.model.Appointment;
import com.petcare.backend.model.AppointmentStatus;
import com.petcare.backend.model.Pet;
import com.petcare.backend.model.Role;
import com.petcare.backend.model.User;
import com.petcare.backend.repository.AppointmentRepository;
import com.petcare.backend.repository.PetRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PetRepository petRepository;
    private final CurrentUserService currentUserService;

    public AppointmentService(AppointmentRepository appointmentRepository,
                              PetRepository petRepository,
                              CurrentUserService currentUserService) {
        this.appointmentRepository = appointmentRepository;
        this.petRepository = petRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> getAppointments() {
        User user = currentUserService.getCurrentUser();
        List<Appointment> appointments = user.getRole() == Role.ADMIN
                ? appointmentRepository.findAllByOrderByAppointmentTimeDesc()
                : appointmentRepository.findByClientIdOrderByAppointmentTimeDesc(user.getId());
        return appointments.stream().map(DtoMapper::toAppointmentResponse).toList();
    }

    @Transactional
    public AppointmentResponse book(AppointmentRequest request) {
        User user = currentUserService.getCurrentUser();
        Pet pet = petRepository.findById(request.petId())
                .orElseThrow(() -> new ResourceNotFoundException("Pet not found: " + request.petId()));

        if (user.getRole() != Role.ADMIN && !pet.getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("You can only book appointments for your own pets");
        }

        Appointment appointment = new Appointment();
        appointment.setPet(pet);
        appointment.setClient(pet.getOwner());
        appointment.setAppointmentTime(request.appointmentTime());
        appointment.setReason(request.reason());
        appointment.setNotes(request.notes());
        appointment.setStatus(AppointmentStatus.PENDING);
        return DtoMapper.toAppointmentResponse(appointmentRepository.save(appointment));
    }

    @Transactional
    public AppointmentResponse updateStatus(Long id, StatusUpdateRequest request) {
        User user = currentUserService.getCurrentUser();
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found: " + id));

        boolean isOwner = appointment.getClient().getId().equals(user.getId());
        boolean isAdmin = user.getRole() == Role.ADMIN;

        // Clients may only cancel their own appointments; admins may set any status.
        if (!isAdmin) {
            if (!isOwner) {
                throw new AccessDeniedException("You cannot modify this appointment");
            }
            if (request.status() != AppointmentStatus.CANCELLED) {
                throw new BadRequestException("Clients can only cancel appointments");
            }
        }

        appointment.setStatus(request.status());
        return DtoMapper.toAppointmentResponse(appointmentRepository.save(appointment));
    }

    @Transactional
    public void delete(Long id) {
        User user = currentUserService.getCurrentUser();
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found: " + id));
        if (user.getRole() != Role.ADMIN && !appointment.getClient().getId().equals(user.getId())) {
            throw new AccessDeniedException("You cannot delete this appointment");
        }
        appointmentRepository.delete(appointment);
    }
}
