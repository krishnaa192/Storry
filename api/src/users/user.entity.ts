import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

// There's only ever meant to be one administrator (the site owner), but this
// is modeled as a normal table so a second contributor account could be
// added later without a schema change.
@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  passwordHash: string;

  @Column()
  name: string;

  @Column({ default: 'admin' })
  role: string;

  @CreateDateColumn()
  createdAt: Date;
}
