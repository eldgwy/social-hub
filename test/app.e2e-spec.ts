import { Test, TestingModule } from '@nestjs/testing';
import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';

import { AppModule } from '../src/app.module';
import { configureApp } from '../src/configure-app';
import { configureSwagger } from '../src/configure-swagger';
import { Module } from '@nestjs/common';


@Module({})
class EmptyModule {}

describe('AppController (e2e)', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication<NestExpressApplication>();

    configureApp(app);

    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('/ (GET)', async () => {
    await request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('/docs (GET) should return Swagger UI', async () => {
    await request(app.getHttpServer())
      .get('/docs')
      .expect(200)
      .expect('Content-Type', /html/);
  });
  it('/docs-json (GET) should return OpenAPI document', async () => {
    const response = await request(app.getHttpServer())
      .get('/docs-json')
      .expect(200);
    expect(response.body).toMatchObject({
      info: {
        title: 'SocialHub API',
        version: '1.0.0',
      },
    });
    expect(response.body.components.securitySchemes).toHaveProperty(
      'access-token',
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Enter your JWT access token',
      },
    );
  });

  it('should disable Swagger in production', async () => {
    const originalNodeEnv = process.env.NODE_ENV;
    let productionApp: NestExpressApplication | undefined;

    try {
      process.env.NODE_ENV = 'production';

      const moduleFixture = await Test.createTestingModule({
        imports: [EmptyModule],
      }).compile();

      productionApp =
        moduleFixture.createNestApplication<NestExpressApplication>();

      configureSwagger(productionApp);

      await productionApp.init();

      await request(productionApp.getHttpServer())
        .get('/docs')
        .expect(404);

      await request(productionApp.getHttpServer())
        .get('/docs-json')
        .expect(404);
    } finally {
      await productionApp?.close();

      if (originalNodeEnv === undefined) {
        delete process.env.NODE_ENV;
      } else {
        process.env.NODE_ENV = originalNodeEnv;
      }
    }
  });
});
