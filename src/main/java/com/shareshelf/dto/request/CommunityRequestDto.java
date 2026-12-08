package com.shareshelf.dto.request;

import com.shareshelf.entity.CommunityVisibility;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CommunityRequestDto {

    @NotBlank
    @Size(max = 100)
    private String name;

    @Size(max = 3000)
    private String description;

    @Size(max = 1000)
    private String coverImageUrl;

    @NotNull
    private CommunityVisibility visibility;
}