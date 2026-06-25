package game.divinethings;

import edu.monash.fit2099.engine.actions.Action;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.positions.Exit;
import edu.monash.fit2099.engine.positions.GameMap;
import edu.monash.fit2099.engine.positions.Location;


import java.util.ArrayList;
import java.util.Random;

/**
 * author: Vanshika
 * Class that contains functionality of the Wind power
 * implements Divine Power
 */

public class WindPower implements DivinePower {
    @Override
    public String execute(Actor attacker, Actor target, GameMap map) {
        Random random = new Random();
        ArrayList<Action> actions = new ArrayList<>();
// wind's special attack to move target to adjacent location
        for (Exit exit : map.locationOf(attacker).getExits()) {
            Location destination = exit.getDestination();
            if (destination.canActorEnter(target)) {

                actions.add(exit.getDestination().getMoveAction(attacker, "around", exit.getHotKey()));

            }


        }


        actions.get(random.nextInt(actions.size())).execute(target, map);
        return target + "moved a random location: Wind power activated ~";


    }

    @Override
    public String toString() {
        return "Wind 🍃";


    }
}




