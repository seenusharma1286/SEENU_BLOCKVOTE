# from pydantic import BaseModel, EmailStr, Field, ConfigDict


# class StudentRegistration(BaseModel):
#     model_config = ConfigDict(str_strip_whitespace=True)

#     name: str = Field(min_length=2, max_length=100)
#     email: EmailStr
#     voter_number: str = Field(min_length=3, max_length=50)
#     password: str = Field(min_length=8, max_length=128)

# class StudentLogin(BaseModel):
#     email: EmailStr
#     password: str = Field(min_length=1, max_length=128)

from typing import Optional
from pydantic import BaseModel, EmailStr, Field, ConfigDict


class StudentRegistration(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    voter_number: str = Field(min_length=3, max_length=50)
    password: str = Field(min_length=8, max_length=128)
    college_id: str = Field(min_length=3, max_length=50)
    department: str = Field(min_length=1, max_length=50)
    year: str = Field(min_length=1, max_length=20)
    class_name: str = Field(min_length=1, max_length=50)


class StudentLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)