package com.brocode.digital.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record InquiryRequest(
        @NotBlank(message = "Full name is required.")
        @Size(min = 2, max = 120, message = "Full name must be between 2 and 120 characters.")
        String fullName,

        @Size(max = 150, message = "Business name must not exceed 150 characters.")
        String companyName,

        @NotBlank(message = "Email address is required.")
        @Email(message = "Please provide a valid email address.")
        @Size(max = 160, message = "Email must not exceed 160 characters.")
        String email,

        @NotBlank(message = "Phone number is required.")
        @Pattern(regexp = "^\\+?[0-9\\s\\-()]{10,18}$", message = "Please provide a valid phone number.")
        String phone,

        @NotBlank(message = "Service selection is required.")
        @Size(max = 80)
        String service,

        @NotBlank(message = "Budget range is required.")
        @Size(max = 80)
        String budget,

        @NotBlank(message = "Project description is required.")
        @Size(min = 15, max = 4000, message = "Project description must be between 15 and 4000 characters.")
        String description
) {}
