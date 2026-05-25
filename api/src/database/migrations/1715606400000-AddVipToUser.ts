import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddVipToUser1715606400000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'user',
      new TableColumn({
        name: 'isVip',
        type: 'boolean',
        default: false,
        isNullable: false,
      }),
    );

    await queryRunner.addColumn(
      'user',
      new TableColumn({
        name: 'vipExpiryDate',
        type: 'timestamp',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('user', 'vipExpiryDate');
    await queryRunner.dropColumn('user', 'isVip');
  }
}
