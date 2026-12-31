import { IAlianzaRepository } from '../domain/alianza.repository';

export const uploadAlianzaUseCase = (repository: IAlianzaRepository) => {
    return repository.uploadAlianza;
}
