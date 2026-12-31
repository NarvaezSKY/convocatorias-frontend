import { IAlianzaRepository } from '../domain/alianza.repository';

export const deleteAlianzaUseCase = (repository: IAlianzaRepository) => {
    return repository.deleteAlianza;
}
