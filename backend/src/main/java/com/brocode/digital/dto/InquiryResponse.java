package com.brocode.digital.dto;

import java.time.OffsetDateTime;

public record InquiryResponse(
        Long id,
        String fullName,
        String companyName,
        String email,
        String phone,
        String service,
        String budget,
        String description,
        String status,
        OffsetDateTime createdAt,
        String message
) {}
