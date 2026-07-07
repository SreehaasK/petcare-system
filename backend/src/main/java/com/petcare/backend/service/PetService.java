package com.petcare.backend.service;

import com.petcare.backend.dto.PetDtos.PetRequest;
import com.petcare.backend.dto.PetDtos.PetResponse;
import com.petcare.backend.exception.ResourceNotFoundException;
import com.petcare.backend.model.Pet;
import com.petcare.backend.model.Role;
import com.petcare.backend.model.User;
import com.petcare.backend.repository.PetRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PetService {

    private final PetRepository petRepository;
    private final CurrentUserService currentUserService;

    public PetService(PetRepository petRepository, CurrentUserService currentUserService) {
        this.petRepository = petRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<PetResponse> getMyPets() {
        User user = currentUserService.getCurrentUser();
        return petRepository.findByOwnerId(user.getId()).stream()
                .map(DtoMapper::toPetResponse)
                .toList();
    }

    @Transactional
    public PetResponse create(PetRequest request) {
        User user = currentUserService.getCurrentUser();
        Pet pet = new Pet();
        pet.setName(request.name());
        pet.setSpecies(request.species());
        pet.setBreed(request.breed());
        pet.setAge(request.age());
        pet.setOwner(user);
        return DtoMapper.toPetResponse(petRepository.save(pet));
    }

    @Transactional
    public PetResponse update(Long id, PetRequest request) {
        Pet pet = getOwnedPet(id);
        pet.setName(request.name());
        pet.setSpecies(request.species());
        pet.setBreed(request.breed());
        pet.setAge(request.age());
        return DtoMapper.toPetResponse(petRepository.save(pet));
    }

    @Transactional
    public void delete(Long id) {
        Pet pet = getOwnedPet(id);
        petRepository.delete(pet);
    }

    private Pet getOwnedPet(Long id) {
        User user = currentUserService.getCurrentUser();
        Pet pet = petRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pet not found: " + id));
        if (user.getRole() != Role.ADMIN && !pet.getOwner().getId().equals(user.getId())) {
            throw new AccessDeniedException("You do not own this pet");
        }
        return pet;
    }
}
