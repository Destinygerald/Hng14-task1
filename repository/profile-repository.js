import { Repository } from "./_repository.js";
import { Profile } from "../models/profiles.js";

export class ProfileRepository extends Repository {
  constructor() {
    super(Profile);
  }

  async getByName(name) {
    const response = await this.model.findOne({ name: name });
    return response;
  }

  async getAll() {
    const response = await this.model
      .find()
      .select("id name gender age age_group country_id");
    return response;
  }
}
