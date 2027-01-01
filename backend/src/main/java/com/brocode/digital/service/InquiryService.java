package com.brocode.digital.service;

import com.brocode.digital.dto.InquiryRequest;
import com.brocode.digital.dto.InquiryResponse;
import com.brocode.digital.entity.Inquiry;
import com.brocode.digital.repository.InquiryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class InquiryService {

    private final InquiryRepository inquiryRepository;

    public InquiryService(InquiryRepository inquiryRepository) {
        this.inquiryRepository = inquiryRepository;
    }

    @Transactional
    public InquiryResponse createInquiry(InquiryRequest request) {
        Inquiry entity = new Inquiry();
        entity.setFullName(request.fullName().trim());
        entity.setCompanyName(request.companyName() == null ? null : request.companyName().trim());
        entity.setEmail(request.email().trim().toLowerCase());
        entity.setPhone(request.phone().trim());
        entity.setService(request.service().trim());
        entity.setBudget(request.budget().trim());
        entity.setDescription(request.description().trim());
        entity.setStatus("NEW");

        Inquiry saved = inquiryRepository.save(entity);
        return toResponse(saved, "Inquiry submitted successfully.");
    }

    @Transactional(readOnly = true)
    public List<InquiryResponse> listInquiries() {
        return inquiryRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(inquiry -> toResponse(inquiry, null))
                .toList();
    }

    private InquiryResponse toResponse(Inquiry inquiry, String message) {
        return new InquiryResponse(
                inquiry.getId(),
                inquiry.getFullName(),
                inquiry.getCompanyName(),
                inquiry.getEmail(),
                inquiry.getPhone(),
                inquiry.getService(),
                inquiry.getBudget(),
                inquiry.getDescription(),
                inquiry.getStatus(),
                inquiry.getCreatedAt(),
                message
        );
    }
}
