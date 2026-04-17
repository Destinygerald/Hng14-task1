import { APIError, ExternalApiError } from "../middleware/error-handler.js";
import { validateProfileCreate } from "../utils/validator.js";
import { ProfileRepository } from "../repository/profile-repository.js";
import { assignGroup, selectCountry } from "../utils/functions.js";
import { connectDb } from "../config/db.js";

const DbProfile = new ProfileRepository();

export async function createProfile(req, res) {
  await connectDb();
  const { error } = validateProfileCreate(req.body);

  if (error) throw new APIError("Bad Request: Missinog or empty name", 400);

  const { name } = req.body;

  // Check if the name is already in our DB
  const profileExists = await DbProfile.getByName(name);

  if (profileExists) {
    return res.status(200).json({
      status: "success",
      message: "Profile already exists",
      data: profileExists,
    });
  }

  // Get Gender
  const genderResponse = await fetch(
    `${process.env.GENDERIZE_API}?name=${name}`,
  );
  const gender = await genderResponse.json();

  if (!gender.gender)
    throw new ExternalApiError(`Genderize returned an invalid response`, 502);

  // Get Age
  const age = await fetch(`${process.env.AGIFY_API}?name=${name}`);

  const ageResponse = await age.json();

  if (!ageResponse.age)
    throw new ExternalApiError(`Agify returned an invalid response`, 502);

  // Get Nationality
  const nationality = await fetch(
    `${process.env.NATIONALIZE_API}?name=${name}`,
  );

  const nationalityResponse = await nationality.json();

  if (nationalityResponse.country.length == 0)
    throw new ExternalApiError(`Nationalize returned an invalid response`, 502);

  const nationalityResult = selectCountry(nationalityResponse.country);

  const newProfile = {
    name: name,
    gender: gender.gender,
    gender_probability: gender.probability,
    sample_size: gender.count,
    age: ageResponse.age,
    age_group: assignGroup(ageResponse.age),
    country_id: nationalityResult.country_id,
    country_probability: nationalityResult.probability,
  };

  const createdProfile = await DbProfile.create(newProfile);

  return res.status(201).json({
    status: "success",
    data: createdProfile,
  });
}

export async function getProfile(req, res) {
  await connectDb();
  const { id } = req.params;

  const result = await DbProfile.getById(id);

  if (!result) throw new APIError("Profile not found", 404);

  return res.status(200).json({
    status: "success",
    data: result,
  });
}

export async function getAllProfile(req, res) {
  await connectDb();
  const result = await DbProfile.getAll();

  return res.status(200).json({
    status: "success",
    count: result.length,
    data: result,
  });
}

export async function deleteProfile(req, res) {
  await connectDb();
  const { id } = req.params;

  const result = await DbProfile.deleteById(id);

  if (!result) throw new APIError("Not Found: Profile not found", 404);

  return res.status(204).json();
}
