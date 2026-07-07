package com.petcare.backend.service;

import com.petcare.backend.dto.ClientDtos.ClientResponse;
import com.petcare.backend.exception.ResourceNotFoundException;
import com.petcare.backend.model.Role;
import com.petcare.backend.model.User;
import com.petcare.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ClientService {

    private final UserRepository userRepository;

    public ClientService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<ClientResponse> getAllClients() {
        return userRepository.findByRole(Role.CLIENT).stream()
                .map(DtoMapper::toClientResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ClientResponse getClient(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Client not found: " + id));
        return DtoMapper.toClientResponse(user);
    }
}
