"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const altair_express_middleware_1 = require("altair-express-middleware");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.enableCors({
        origin: true,
        credentials: true,
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        transform: true,
        whitelist: true,
    }));
    app.use('/altair', (0, altair_express_middleware_1.altairExpress)({
        endpointURL: '/graphql',
    }));
    const port = process.env.PORT ? Number(process.env.PORT) : 4000;
    await app.listen(port);
    console.log(`PulseOps GraphQL API running at http://localhost:${port}/graphql`);
    console.log(`Altair GraphQL Client available at http://localhost:${port}/altair`);
}
bootstrap();
//# sourceMappingURL=main.js.map