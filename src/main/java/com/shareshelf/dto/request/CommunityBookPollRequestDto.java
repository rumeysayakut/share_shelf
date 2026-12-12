
package com.shareshelf.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
public class CommunityBookPollRequestDto {

    @NotBlank(message = "Oylama başlığı boş bırakılamaz.")
    @Size(max = 200, message = "Oylama başlığı en fazla 200 karakter olabilir.")
    private String title;

    @NotNull(message = "Başlangıç tarihi gereklidir.")
    private LocalDateTime startsAt;

    @NotNull(message = "Bitiş tarihi gereklidir.")
    private LocalDateTime endsAt;

    @NotEmpty(message = "Oylamaya en az bir kitap eklemelisiniz.")
    @Valid
    private List<CommunityPollBookRequestDto> books;
}
