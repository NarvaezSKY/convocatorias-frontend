import { IAlianzaRepository } from "../domain/alianza.repository";


export const getSingleAlianzaUseCase = (repository: IAlianzaRepository) => {
    return repository.getSingleAlianza;
}
