package game.actor;

import edu.monash.fit2099.engine.actions.Action;
import edu.monash.fit2099.engine.actions.ActionList;
import edu.monash.fit2099.engine.actions.DoNothingAction;
import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.actors.Behaviour;
import edu.monash.fit2099.engine.displays.Display;
import edu.monash.fit2099.engine.items.Item;
import edu.monash.fit2099.engine.positions.Exit;
import edu.monash.fit2099.engine.positions.GameMap;
import edu.monash.fit2099.engine.positions.Location;
import game.action.*;
import game.attributes.Status;
import game.behaviours.WanderBehaviour;
import game.item.CrimsonTear;
import game.weapon.WeaponItem;

import java.util.Iterator;
import java.util.Map;
import java.util.TreeMap;

/**
 * Class representing the Scarab.
 * For now, it can only wander around the map.
 * It can also boost the player's health and mana.
 * Created by:
 * @contributor Rebecca Lim 33458464
 */
public class Scarab extends Actor {
    Display display = new Display();
    private Map<Integer, Behaviour> behaviours = new TreeMap<>();

    /**
     * Constructor for the Scarab.
     * Initializes the Scarab with a name, display character, and health points.
     * Adds a WanderBehaviour to the Scarab's behaviours.
     * Adds the POISON_RESISTANT capability to the Scarab.
     */
    public Scarab() {
        super("Scarab", 'b', 25);
        this.behaviours.put(999, new WanderBehaviour());
        this.addCapability(Status.POISON_RESISTANT);
    }

    /**
     * Returns a list of allowable actions that other actors can perform on this Scarab.
     *
     * @param otherActor The actor performing the action.
     * @param direction The direction of the other actor.
     * @param map The map the actor is on.
     * @return a list of allowable actions
     */
    @Override
    public ActionList allowableActions(Actor otherActor, String direction, GameMap map) {
        ActionList actions = new ActionList();
        if (this.hasCapability(Status.STUNNED)) {
            actions.add(new DoNothingAction());
            return actions;
        } else {

            if (otherActor.hasCapability(Status.HOSTILE_TO_ENEMY)) {
                actions.add(new AttackAction(this, direction));
            }
            actions.add(new BoostAction(this, 10, 30, 50));
            return actions;
        }
        }

    /**
     * Handles the Scarab becoming unconscious.
     * Causes an explosion that hurts adjacent actors and drops a Crimson Tear.
     *
     * @param map The map the actor is on.
     * @return a string describing the result of the action
     */
    @Override
    public String unconscious(Actor actor, GameMap map) {
        Location currentLocation = map.locationOf(this);
        Iterator allExits = currentLocation.getExits().iterator();

        while (allExits.hasNext()) {
            Exit exit = (Exit) allExits.next();
            Actor adjacent = exit.getDestination().getActor();
            // checks for actors adjacent to scarab
            if (adjacent != null) {
                adjacent.hurt(25);
                display.println(this + " explodes, hurting " + adjacent);
            }
        }
        int x = currentLocation.x();
        int y = currentLocation.y();
        map.at(x, y).addItem(new CrimsonTear());
        map.removeActor(this);
        display.println(this + "'s death results in an explosion");
        return (this + " dropped a Crimson Tear");
    }

    /**
     * Determines the action the Scarab will perform on its turn.
     *
     * @param actions The list of possible actions.
     * @param lastAction The last action performed.
     * @param map The map the actor is on.
     * @param display The display to show messages.
     * @return the action to be performed
     */
    @Override
    public Action playTurn(ActionList actions, Action lastAction, GameMap map, Display display) {
        if (this.hasCapability(Status.STUNNED)) {
            return new DoNothingAction();
        }

        for (Behaviour behaviour : behaviours.values()) {
            Action action = behaviour.getAction(this, map);
            if (action != null)
                return action;
        }
        return new DoNothingAction();
    }
}