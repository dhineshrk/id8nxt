import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { AnalyticsService } from './analytics/analytics.service';
import { AnalyticsResolver } from './graphql/analytics.resolver';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      sortSchema: true,
      playground: false,
      introspection: true,
    }),
  ],
  providers: [AnalyticsService, AnalyticsResolver],
})
export class AppModule {}
