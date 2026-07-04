package com.aziz.taskforgeai.dto;

import com.aziz.taskforgeai.entity.TaskStatus;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record TaskPositionRequest(

        @NotNull(message = "L'identifiant est obligatoire")
        Long id,

        @NotNull(message = "Le statut est obligatoire")
        TaskStatus status,

        @NotNull(message = "La position est obligatoire")
        @Min(value = 0, message = "La position est invalide")
        Integer position

) {
}