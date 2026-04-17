export class Repository {
  constructor(model) {
    this.model = model;
  }

  async create(body) {
    const response = await this.model.create(body);
    return response;
  }

  async getById(id) {
    const response = await this.model.findOne({ _id: id });
    return response;
  }

  async getAll() {
    const response = await this.model.find();
    return response;
  }

  async edit(id, body) {
    // const
  }

  async deleteById(id) {
    const response = await this.model.findOneAndDelete({ _id: id });

    return response;
  }
}
