import { Client, cacheExchange, fetchExchange } from 'urql';

const GRAPHQL_ENDPOINT =
  import.meta.env.VITE_GRAPHQL_URL || '/graphql';

export const urqlClient = new Client({
  url: GRAPHQL_ENDPOINT,
  exchanges: [cacheExchange, fetchExchange],
});
