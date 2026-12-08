
package com.shareshelf.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CommunityMessageRequestDto {

    @NotBlank(message = "Mesaj boş bırakılamaz.")
    @Size(max = 3000, message = "Mesaj en fazla 3000 karakter olabilir.")
    private String content;
}
