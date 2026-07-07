package com.petcare.backend.repository;

import com.petcare.backend.model.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByClientIdOrderByAppointmentTimeDesc(Long clientId);
    List<Appointment> findAllByOrderByAppointmentTimeDesc();
}
