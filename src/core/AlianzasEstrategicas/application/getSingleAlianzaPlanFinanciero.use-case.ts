import { IAlianzaPlanFinancieroRepository } from '../domain/alianza-plan-financiero.repository';

export const getSingleAlianzaPlanFinancieroUseCase = (repository: IAlianzaPlanFinancieroRepository) => {
    return repository.getSinglePlanFinanciero;
}
