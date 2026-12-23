from api import app, db
from models import User
import copy

from api import app, db
from models import User
from sys import argv, exit
import random
import string

if len(argv) <= 1:
    exit("need username as argument")

old_name = argv[1].lower()
new_name = argv[2].lower()

with app.app_context():
    new_name_user = User.query.filter_by(username=new_name).first()
    if new_name_user:
        print(new_name_user)
        exit("username is taken")

    old_name_user = User.query.filter_by(username=old_name).first()
    if not old_name_user:
        exit("no user with old username")

    old_name_user.username = new_name
    db.session.commit()
    print(f"New username: '{old_name_user.username}'")
