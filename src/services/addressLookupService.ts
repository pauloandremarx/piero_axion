interface ViaCepResponse {
  cep?: string;
  logradouro?: string;
  complemento?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
  erro?: boolean;
}

export interface AddressLookupResult {
  postalCode: string;
  street: string;
  district: string;
  city: string;
  state: string;
  complement: string;
}

function normalizeDigits(value: string) {
  return value.replace(/\D/g, '');
}

export const addressLookupService = {
  async findByPostalCode(postalCode: string): Promise<AddressLookupResult> {
    const digits = normalizeDigits(postalCode);

    if (digits.length !== 8) {
      throw new Error('Informe um CEP valido com 8 digitos.');
    }

    const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`);

    if (!response.ok) {
      throw new Error('Nao foi possivel consultar o CEP no momento.');
    }

    const data = (await response.json()) as ViaCepResponse;

    if (data.erro) {
      throw new Error('CEP nao encontrado. Confira os numeros e tente novamente.');
    }

    return {
      postalCode: data.cep ?? postalCode,
      street: data.logradouro ?? '',
      district: data.bairro ?? '',
      city: data.localidade ?? '',
      state: data.uf ?? '',
      complement: data.complemento ?? '',
    };
  },
};
