
package com.shareshelf.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CommunityPollBookRequestDto {

    @NotBlank(message = "Kitap adı boş bırakılamaz.")
    @Size(max = 200, message = "Kitap adı en fazla 200 karakter olabilir.")
    private String title;

    @NotBlank(message = "Yazar adı boş bırakılamaz.")
    @Size(max = 150, message = "Yazar adı en fazla 150 karakter olabilir.")
    private String author;
}
