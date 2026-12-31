import { IAlianzaRepository } from "../domain/alianza.repository";

export const patchAlianzaUseCase = (repository: IAlianzaRepository) => {
    return repository.patchAlianza;
}
