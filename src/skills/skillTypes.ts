export interface Skill {
  name: string;
  run(input: any): Promise<any>;
}
