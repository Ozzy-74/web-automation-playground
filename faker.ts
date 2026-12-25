import{faker} from "@faker-js/faker";

export class fakerData {

    static getFullName(): string {
        return faker.person.fullName({ sex: "male" });
    }

    static getEmail(name: string): string {
        return `${name.toLowerCase().replace(" ", ".")}@example.com`;
    }

    static getPhone():string{
        return `+91 ${faker.string.numeric(10)}`;
    }

    static getAddress():string{
        return faker.location.streetAddress({useFullAddress:true})
    }
}
