import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddVideoUrlVipToEpisode1715606500000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'episode',
      new TableColumn({
        name: 'video_url_vip',
        type: 'varchar',
        length: '512',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('episode', 'video_url_vip');
  }
}
