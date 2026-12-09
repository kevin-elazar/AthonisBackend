import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Origem de cada registro de campo: toque do entregador (manual), chegada
 * detectada pelo GPS (auto) ou horário sugerido pelo aplicativo e confirmado
 * pelo entregador (suggested). Tudo o que já existe foi toque.
 */
export class RouteEventSource1795800000000 implements MigrationInterface {
  name = 'RouteEventSource1795800000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "route_event" ADD "source" character varying(12) NOT NULL DEFAULT 'manual'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "route_event" DROP COLUMN "source"`);
  }
}
